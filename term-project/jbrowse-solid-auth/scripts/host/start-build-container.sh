#/bin/bash

podman run -it --rm \
    --name jbrowse-plugin-build \
    -p 9000:9000 \
    -v ./:/opt/jbrowse-root:Z \
    -v ./scripts/container:/opt/jbrowse-scripts:Z \
    --entrypoint bash \
    node:26-slim \
    /opt/jbrowse-scripts/start-plugin-dev.sh