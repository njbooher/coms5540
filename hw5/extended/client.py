"""
Provided interactive client for the causal-consistency assignment.

Start: python3 client.py

Commands: R (read), W x (append text x), Q (quit).
The destination port is requested separately for each operation.

With arbitrary server ports, a port is accepted only after a server
responds to a HELLO request with a valid replica identity.
"""
import json
import socket
from common import HOST, NUM_REPLICAS, send_message as common_send_message

class CausalClient:

    def __init__(self, *args):

        if len(args) > NUM_REPLICAS:
            raise ValueError("CausalClient received too many ports")

        # we maintain a clock for all replicas
        self.context = [0 for i in range(NUM_REPLICAS)]

        self.ports = args

    def update_context(self, timestamp):
        for i in range(NUM_REPLICAS):
            self.context[i] = max(self.context[i], timestamp[i])

    def send_message(self, replica, message, timeout=None):
        response = common_send_message(HOST, self.ports[replica], message, timeout=timeout)
        if response.get("status") == "OK":
            print("Result:", response.get("value", ""))
            print("Timestamp:", response.get("timestamp"))
            if "timestamp" in response:
                self.update_context(response["timestamp"])
        else:
            print("Server response:", response)
        return response

    def read(self, replica, bin=None):
        if bin is not None:
            return self.send_message(replica, {"type": "READ", "bin": bin, "context": self.context.copy()})
        else:
            return self.send_message(replica, {"type": "READ", "context": self.context.copy()})

    def write(self, replica, value, bin=None):
        if bin is not None:
            self.send_message(replica, {"type": "WRITE", "bin": bin, "value": value, "context": self.context.copy()})
        else:
            self.send_message(replica, {"type": "WRITE", "value": value, "context": self.context.copy()})

class InteractiveCausalClient(CausalClient):
    
    def __init__(self):
        self.context = [0 for i in range(NUM_REPLICAS)]

    def prompt_operation(self):
        while True:
            raw = input(
                "Your command (R - Read, W x - Append x to string): "
            )
            stripped = raw.strip()
            if stripped.upper() == "Q":
                return None
            if stripped.upper() == "R":
                return {"type": "READ", "context": self.context.copy()}
            if len(raw) >= 3 and raw[0].upper() == "W" and raw[1].isspace():
                value = raw[2:]
                if value:
                    return {
                        "type": "WRITE",
                        "value": value,
                        "context": self.context.copy(),
                    }
            print("Invalid command. Enter R, W x, or Q.")

    def prompt_port(self):
        prompt = "Which replica to contact (input the port number of the replica): "
        while True:
            raw = input(prompt).strip()
            try:
                port = int(raw)
                if not 1 <= port <= 65535:
                    raise ValueError("Out of range")
                response = common_send_message(
                    HOST, port, {"type": "HELLO"}, timeout=2
                )
                if (
                    response.get("status") == "OK"
                    and type(response.get("replica_id")) is int
                    and response["replica_id"] in range(NUM_REPLICAS)
                ):
                    return port
            except (ValueError, OSError, TimeoutError, EOFError):
                pass
            except (KeyError, TypeError, AttributeError):
                pass
            prompt = "The provided port number is invalid; please provide a valid one: "
    
    def main(self):
        print("Causal-consistency client (Q to quit)")
        while True:
            try:
                request = self.prompt_operation()
                if request is None:
                    return
                port = self.prompt_port()
                # No client timeout: a causally blocked READ/WRITE may need to wait.
                response = common_send_message(HOST, port, request)
                if response.get("status") == "OK":
                    print("Result:", response.get("value", ""))
                    print("Timestamp:", response.get("timestamp"))
                    if "timestamp" in response:
                        self.update_context(response["timestamp"])
                else:
                    print("Server response:", response)
            except (KeyboardInterrupt, EOFError):
                print()
                return
            except (OSError, ValueError) as exc:
                print("Request failed:", exc)
                # Keep the causal context unchanged on a failed request.
    
class PersistentCausalClient(CausalClient):

    def __init__(self, *args, timeout=None):

        super(PersistentCausalClient, self).__init__(*args)
    
        """Establish connections to replicas on provided list of ports"""

        # these are the ones we're actually going to connect to

        self.replica_sockets = []
        self.replica_connections = []

        for i, port in enumerate(args):
            replica_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            replica_socket.settimeout(timeout)
            replica_socket.connect((HOST, port))
            self.replica_sockets.append(replica_socket)
            self.replica_connections.append(replica_socket.makefile("rwb"))

            response = self.send_message(i, {"type": "HELLO", "connection":"persistent"})

            if not (
                response.get("status") == "OK"
                and type(response.get("replica_id")) is int
                and response["replica_id"] in range(NUM_REPLICAS)
            ):
                raise ConnectionError(f"Error establishing connection to replica on port {port}")

    def send_message(self, replica, message, timeout=None):
        """Send one JSON request and return one JSON response."""

        if timeout is not None:
            self.replica_sockets[replica].settimeout(timeout)

        payload = (json.dumps(message) + "\n").encode("utf-8")
        self.replica_connections[replica].write(payload)
        self.replica_connections[replica].flush()
        line = self.replica_connections[replica].readline()
        
        if not line:
            raise ConnectionError("Peer closed connection without a response.")

        response = json.loads(line.decode("utf-8"))
        if response.get("status") == "OK":
            print("Result:", response.get("value", ""))
            print("Timestamp:", response.get("timestamp"))
            if "timestamp" in response:
                self.update_context(response["timestamp"])
        else:
            print("Server response:", response)

        return response

if __name__ == "__main__":
    client = InteractiveCausalClient()
    client.main()
