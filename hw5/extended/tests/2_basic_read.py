import sys
sys.path.append('.')
from client import PersistentCausalClient

def main():

    client = PersistentCausalClient(5000)
    client.write(0, 'A')
    client.read(0)

if __name__ == "__main__":
    main()
    