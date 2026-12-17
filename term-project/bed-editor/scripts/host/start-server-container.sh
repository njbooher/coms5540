#/bin/bash

podman run -it --rm \
    --no-hosts \
    --name bed-editor-server \
    -p 7000:7000 \
    -v ./webroot:/opt/bed-editor-webroot:Z \
    -v ./scripts/container:/opt/bed-editor-scripts:Z \
    --entrypoint bash \
    node:26-slim \
    /opt/bed-editor-scripts/start-bed-editor.sh