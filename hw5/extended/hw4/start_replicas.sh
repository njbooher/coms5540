# you must manually change NUM_REPLICAS in common.py for this to work
tmux \
    new-session  'python server.py --persistent 0 5000 5001 5002 5003' \; \
    split-window -h 'python server.py --persistent 1 5000 5001 5002 5003' \; \
    split-window -h 'python server.py --persistent 2 5000 5001 5002 5003' \; \
    split-window -h 'python server.py --persistent 3 5000 5001 5002 5003'