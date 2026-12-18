#!/bin/bash
cd /private/tmp/claude-501/s/920802748069/scratchpad/p331
: > runs2.txt
for r in $(seq 1 15); do
  for m in ts n1 n1j n3cs n3cp w1 w3; do node h.mjs $m >> runs2.txt 2>&1; done
done
echo done >> runs2.txt
