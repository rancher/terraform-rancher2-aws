#!/bin/bash
set -u

echo "================================================================================"
echo "=== CLUSTER DIAGNOSTIC LOGS & NODE SIZING OOM REPORT ==="
echo "================================================================================"

echo ""
echo "=== Node Inventory & Status ==="
kubectl get nodes -o wide || true

echo ""
echo "=== Node Resource Capacity & Allocatable ==="
kubectl get nodes -o jsonpath='{range .items[*]}{"Node: "}{.metadata.name}{"\n  CPU Capacity: "}{.status.capacity.cpu}{" | Allocatable: "}{.status.allocatable.cpu}{"\n  Memory Capacity: "}{.status.capacity.memory}{" | Allocatable: "}{.status.allocatable.memory}{"\n  Conditions:\n"}{range .status.conditions}{"    "}{.type}{"="}{.status}{" (reason: "}{.reason}{", message: "}{.message}{")\n"}{end}{"\n"}{end}' 2>/dev/null || true

echo ""
echo "=== Node Memory & Disk Pressure Analysis ==="
MEMORY_PRESSURE_NODES=$(kubectl get nodes -o jsonpath='{range .items[?(@.status.conditions[?(@.type=="MemoryPressure")].status=="True")]}{.metadata.name}{" "}{end}' 2>/dev/null || true)
DISK_PRESSURE_NODES=$(kubectl get nodes -o jsonpath='{range .items[?(@.status.conditions[?(@.type=="DiskPressure")].status=="True")]}{.metadata.name}{" "}{end}' 2>/dev/null || true)
PID_PRESSURE_NODES=$(kubectl get nodes -o jsonpath='{range .items[?(@.status.conditions[?(@.type=="PIDPressure")].status=="True")]}{.metadata.name}{" "}{end}' 2>/dev/null || true)

if [ -n "$MEMORY_PRESSURE_NODES" ]; then
  echo "[NODE-SIZE-WARNING] MemoryPressure=True detected on node(s): $MEMORY_PRESSURE_NODES"
  echo "[NODE-SIZE-WARNING] Control plane or worker node 'size' should be increased!"
else
  echo "No nodes are currently reporting MemoryPressure condition."
fi

if [ -n "$DISK_PRESSURE_NODES" ]; then
  echo "[NODE-SIZE-WARNING] DiskPressure=True detected on node(s): $DISK_PRESSURE_NODES"
fi

if [ -n "$PID_PRESSURE_NODES" ]; then
  echo "[NODE-SIZE-WARNING] PIDPressure=True detected on node(s): $PID_PRESSURE_NODES"
fi

echo ""
echo "=== OOMKilled Container Checks ==="
OOM_CONTAINERS=$(kubectl get pods -A -o jsonpath='{range .items[*]}{range .status.containerStatuses[?(@.lastState.terminated.reason=="OOMKilled")]}{"Namespace: "}{$.metadata.namespace}{" | Pod: "}{$.metadata.name}{" | Container: "}{.name}{" | Reason: OOMKilled (lastState exitCode: "}{.lastState.terminated.exitCode}{")\n"}{end}{range .status.containerStatuses[?(@.state.terminated.reason=="OOMKilled")]}{"Namespace: "}{$.metadata.namespace}{" | Pod: "}{$.metadata.name}{" | Container: "}{.name}{" | Reason: OOMKilled (currentState exitCode: "}{.state.terminated.exitCode}{")\n"}{end}{end}' 2>/dev/null || true)

if [ -n "$OOM_CONTAINERS" ]; then
  echo "[NODE-SIZE-WARNING] Detected OOMKilled container(s):"
  echo "$OOM_CONTAINERS"
  echo "[NODE-SIZE-WARNING] Pod memory limits or node size are insufficient for current workload."
else
  echo "No containers currently report termination due to OOMKilled."
fi

echo ""
echo "=== Cluster Events (OOM, Eviction, Resource Pressure) ==="
OOM_EVENTS=$(kubectl get events -A --sort-by='.lastTimestamp' 2>/dev/null | grep -iE 'oom|evict|killed process|killing|out of memory|memorypressure|failedscheduling' || true)

if [ -n "$OOM_EVENTS" ]; then
  echo "[NODE-SIZE-WARNING] Relevant resource pressure / OOM events found:"
  echo "$OOM_EVENTS"
else
  echo "No OOM or eviction events found in recent cluster events."
fi

echo ""
echo "=== Host System Logs Filtered for OOMs (Control Plane Nodes) ==="
CP_NODES=$(kubectl get nodes -l 'node-role.kubernetes.io/control-plane' -o jsonpath='{.items[*].metadata.name}' 2>/dev/null || true)
if [ -z "$CP_NODES" ]; then
  CP_NODES=$(kubectl get nodes -l 'node-role.kubernetes.io/master' -o jsonpath='{.items[*].metadata.name}' 2>/dev/null || true)
fi
if [ -z "$CP_NODES" ]; then
  CP_NODES=$(kubectl get nodes -o jsonpath='{.items[*].metadata.name}' 2>/dev/null || true)
fi

FOUND_SYS_OOM=false
for node in $CP_NODES; do
  echo "--- Node: $node (Host Logs) ---"
  NODE_OOM_LOGS=""

  # Query kubelet log proxy for systemd journal entries matching 'oom'
  JOURNAL_OOM=$(kubectl get --raw "/api/v1/nodes/${node}/proxy/logs/journal?query=oom" 2>/dev/null || true)
  if [ -n "$JOURNAL_OOM" ]; then
    NODE_OOM_LOGS="${NODE_OOM_LOGS}${JOURNAL_OOM}\n"
  fi

  # Query kubelet log proxy for kernel and system log files matching OOM keywords
  for logfile in dmesg messages syslog; do
    FILE_OOM=$(kubectl get --raw "/api/v1/nodes/${node}/proxy/logs/${logfile}" 2>/dev/null | grep -iE 'oom[-_]killer|out of memory|killed process|invoked oom-killer|oom_reaper' || true)
    if [ -n "$FILE_OOM" ]; then
      NODE_OOM_LOGS="${NODE_OOM_LOGS}${FILE_OOM}\n"
    fi
  done

  if [ -n "$NODE_OOM_LOGS" ]; then
    FOUND_SYS_OOM=true
    printf "%b" "$NODE_OOM_LOGS"
    echo "[NODE-SIZE-WARNING] Kernel OOM-killer activity detected on node $node!"
  else
    echo "No OOM-killer messages detected in host system logs for node $node."
  fi
done

if [ "$FOUND_SYS_OOM" = true ] || [ -n "$MEMORY_PRESSURE_NODES" ] || [ -n "$OOM_CONTAINERS" ]; then
  echo ""
  echo "================================================================================"
  echo "[NODE-SIZE-RECOMMENDATION] Node sizing indicators show memory starvation or OOM events."
  echo "Consider increasing the node 'size' parameter (e.g. xl -> xxl) in node_configuration."
  echo "================================================================================"
fi

echo ""
echo "=== Non-Running / Failed Pods ==="
kubectl get pods -A --field-selector=status.phase!=Running,status.phase!=Succeeded -o wide 2>/dev/null || true

echo ""
echo "=== All Pods Status ==="
kubectl get pods -A -o wide 2>/dev/null || true

echo ""
echo "=== Cattle System / Rancher Deployment Status & Logs ==="
kubectl -n cattle-system get pods -o wide 2>/dev/null || true
kubectl -n cattle-system logs deployment/rancher --tail=100 2>/dev/null || true

echo ""
echo "================================================================================"
echo "=== END DIAGNOSTIC LOGS ==="
echo "================================================================================"
