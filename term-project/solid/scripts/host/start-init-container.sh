#/bin/bash

podman run -it --rm \
    --no-hosts \
    --name solid-server \
    -v ./config:/opt/solid-config:Z \
    -v ./storage:/opt/solid-storage:Z \
    -v ./scripts/container:/opt/solid-scripts:Z \
    --entrypoint bash \
    node:26-slim \
    /opt/solid-scripts/initialize-solid-server.sh