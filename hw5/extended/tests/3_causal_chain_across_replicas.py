import sys
sys.path.append('.')
import argparse
from client import CausalClient, PersistentCausalClient

def main(client_class):

    client = client_class(5000, 5001, 5002)
    client.write(0, 'A')
    client.write(1, 'B')
    client.write(2, 'C')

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