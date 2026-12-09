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
    echo "Reconcile (bootstrap_rancher): Checking cluster local status..."
    LOCAL_READY=$(kubectl get clusters.management.cattle.io local -o jsonpath='{.status.conditions[?(@.type=="Ready")].status}' 2>/dev/null || true)
    LOCAL_UPDATED=$(kubectl get clusters.management.cattle.io local -o jsonpath='{.status.conditions[?(@.type=="Updated")].status}' 2>/dev/null || true)
    echo "Reconcile (bootstrap_rancher): Cluster local conditions: Ready='$LOCAL_READY', Updated='$LOCAL_UPDATED'"

    # Rancher issue #58802: On fresh installs, provisioner can enter a loop where Ready=True but Updated is never set.
    # A rolling restart of the deployment unblocks controller reconciliation and sets Updated=True.
    if [ "$LOCAL_READY" != "True" ] || [ "$LOCAL_UPDATED" != "True" ]; then
      echo "Reconcile (bootstrap_rancher): Cluster local is not fully Ready/Updated. Rolling restart of Rancher deployment..."
      kubectl -n cattle-system rollout restart deployment rancher || true
      kubectl -n cattle-system rollout status deployment rancher --timeout=180s || true
    else
      echo "Reconcile (bootstrap_rancher): Bootstrap apply failed despite cluster local conditions. Performing rolling restart of Rancher deployment..."
      kubectl -n cattle-system rollout restart deployment rancher || true
      kubectl -n cattle-system rollout status deployment rancher --timeout=180s || true
    fi
    ;;
  destroy)
    ;;
  *)
    echo "Unknown action: $ACTION"
    exit 1
    ;;
esac
