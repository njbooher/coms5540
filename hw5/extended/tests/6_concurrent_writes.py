import sys
sys.path.append('.')
import argparse
from client import CausalClient, PersistentCausalClient
from multiprocessing import Pool
from io import StringIO
from contextlib import redirect_stdout

def client0(client_class):
    client = client_class(5000)
    client.write(0, 'A')

def client1(client_class):
    client = client_class(5001)
    client.write(0, 'B')

def run_client(context):
    client_class, index = context
    stdout = StringIO()
    with redirect_stdout(stdout):
        globals()['client' + str(index)](client_class)
    return f'Client{index} Output:\n' + stdout.getvalue()

def main(client_class):

    results = []
    with Pool(processes=2) as pool:
        results = pool.map(run_client, [(client_class, 0), (client_class, 1)])

    for result in results:
        print(result)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(
                        prog='server.py',
                        description='Server providing causal-consistency')
    parser.add_argument('--persistent', action='store_true')
    args = parser.parse_args()

    if args.persistent:
        main(PersistentCausalClient)
    else:
        main(CausalClient)