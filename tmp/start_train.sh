#!/usr/bin/env bash
set -e
cd ~/rafik-train
python3 -m venv .venv || true
source .venv/bin/activate
pip -q install --upgrade pip
pip -q install -r requirements.txt

# (re)build dataset + log
mkdir -p logs
python make_dataset.py | tee -a logs/train.log

# si dataset vide, on sort proprement
if [ ! -s data/shopping.jsonl ]; then
  echo "Aucun dataset, skip." | tee -a logs/train.log
  exit 0
fi

# lance le script d'entraînement (présent dans ~/rafik-train)
# s'il plante, on n'arrête pas la boucle auto-learning
python train_qlora.py 2>&1 | tee -a logs/train.log || true
