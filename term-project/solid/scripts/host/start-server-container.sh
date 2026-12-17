#/bin/bash

podman run -it --rm \
    --no-hosts \
    --name solid-server \
    -p 3000:3000 \
    -v ./config:/opt/solid-config:Z \
    -v ./sample-data:/opt/solid-sample-data:Z \
    -v ./storage:/opt/solid-storage:Z \
    -v ./scripts/container:/opt/solid-scripts:Z \
    --entrypoint bash \
    node:26-slim \
    /opt/solid-scripts/start-solid-server.sh