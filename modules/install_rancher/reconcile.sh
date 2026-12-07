#!/usr/bin/env sh

ACTION="$1"
if [ -z "$ACTION" ]; then
  ACTION="apply"
fi

if ! command -v kubectl >/dev/null 2>&1; then
  echo "kubectl not found, skipping reconcile"
  exit 0
fi

case "$ACTION" in
  apply)
    echo "Reconcile (install_rancher): Checking for failed jobs and helm-operations..."

    # Delete any failed Jobs in cattle-fleet-system (such as fleet-migrate-gitrepo-helm-url-regex)
    FAILED_JOBS=$(kubectl get jobs -n cattle-fleet-system -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.status.failed}{"\n"}{end}' 2>/dev/null | awk '$2 > 0 {print $1}')
    if [ -n "$FAILED_JOBS" ]; then
      echo "$FAILED_JOBS" | while read -r job; do
        if [ -n "$job" ]; then
          echo "Reconcile (install_rancher): Deleting failed job $job in cattle-fleet-system..."
          kubectl delete job "$job" -n cattle-fleet-system --timeout=60s || true
        fi
      done
    fi

    # Delete any dead or errored helm-operation pods in cattle-system where helm container exited with an error
    FAILED_HELM_PODS=$(kubectl get pods -n cattle-system -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{range .status.containerStatuses[?(@.name=="helm")]}{.state.terminated.exitCode}{end}{"\n"}{end}' 2>/dev/null | awk '$1 ~ /^helm-operation/ && $2 > 0 {print $1}')
    if [ -n "$FAILED_HELM_PODS" ]; then
      echo "$FAILED_HELM_PODS" | while read -r pod; do
        if [ -n "$pod" ]; then
          echo "Reconcile (install_rancher): Deleting failed helm-operation pod $pod in cattle-system..."
          kubectl delete pod "$pod" -n cattle-system --timeout=60s || true
        fi
      done
    fi
    ;;
  destroy)
    ;;
  *)
    echo "Unknown action: $ACTION"
    exit 1
    ;;
esac
