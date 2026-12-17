#/bin/bash

if [ ! -d /opt/solid-storage/genome-stuff ]; then
    echo "The genome-stuff pod doesn't seem to exist. You must first initialize the server." && exit 1
fi

if [ ! -d /opt/solid-storage/genome-stuff/bls256 ]; then
    cp -R /opt/solid-sample-data/bls256 /opt/solid-storage/genome-stuff/
fi

if [ ! -d /opt/solid-storage/genome-stuff/pxo99a ]; then
    cp -R /opt/solid-sample-data/pxo99a /opt/solid-storage/genome-stuff/
fi

npx @solid/community-server@7.3.1 \
    --config /opt/solid-config/config.json \
    --rootFilePath /opt/solid-storage \
    --baseUrl http://localhost:3000/