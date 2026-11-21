tmux \
    new-session  'python server.py --persistent 0 5000 5001 5002' \; \
    split-window 'python server.py --persistent 1 5000 5001 5002' \; \
    split-window 'python server.py --persistent 2 5000 5001 5002'