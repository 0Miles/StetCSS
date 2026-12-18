#!/bin/bash
cd /private/tmp/claude-501/s/920802748069/scratchpad/p331
: > runs.txt
for r in $(seq 1 11); do
  for m in ts ts-read n1 n1j n2 n2j n3s n3p n3js n3jp n3cp n4s n4p w1 w3 ncore; do
    node h.mjs $m >> runs.txt 2>&1
  done
done
echo done >> runs.txt
