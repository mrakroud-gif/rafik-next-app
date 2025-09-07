#!/usr/bin/env bash
set -e
cd ~/rafik-train
mkdir -p logs
while true; do
  echo "[$(date)] build dataset" | tee -a logs/autolearn.log
  bash ./start_train.sh | tee -a logs/autolearn.log
  echo "[$(date)] pause 30m" | tee -a logs/autolearn.log
  sleep 1800
done
