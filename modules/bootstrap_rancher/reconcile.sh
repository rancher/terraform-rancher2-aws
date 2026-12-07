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
    if [ "$LOCAL_READY" != "True" ]; then
      echo "Reconcile (bootstrap_rancher): Cluster local is not Ready (status: '$LOCAL_READY'). Rolling restart of Rancher deployment..."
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
