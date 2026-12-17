#/bin/bash

podman run -it --rm \
    --no-hosts \
    --name jbrowse-server \
    -p 5000:5000 \
    -v ./webroot:/opt/jbrowse-webroot:Z \
    -v ./config/config.json:/opt/jbrowse-webroot/config.json:Z \
    -v ./scripts/container:/opt/jbrowse-scripts:Z \
    --entrypoint bash \
    node:26-slim \
    /opt/jbrowse-scripts/start-jbrowse.sh