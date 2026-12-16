# solid

## Start Container

Start the server container with

```
podman pull node:26-slim
podman network create solid-term-project
podman run -it --rm \
    --no-hosts \
    --name solid-server \
    --network solid-term-project \
    -p 3000:3000 \
    -v ./config:/opt/solid-config:Z \
    -v ./sample-data:/opt/solid-sample-data:Z \
    -v ./storage:/opt/solid-storage:Z \
    --entrypoint bash \
    node:26-slim
```
## Initialization


In the container, run

```
npx @solid/community-server \
    --seedConfig /opt/solid-config/seed.json \
    --config /opt/solid-config/config.json \
    --rootFilePath /opt/solid-storage \
    --baseUrl http://localhost:3000/
```

Once that completes, CTRL+C to quit the process.

Now copy the sample data into the pod that was created using:

```
cd /opt/solid-sample-data
cp -R bls256 pxo99a /opt/solid-storage/genome-stuff
```

## Run

Now start the server again with:

```
npx @solid/community-server \
    --config /opt/solid-config/config.json \
    --rootFilePath /opt/solid-storage \
    --baseUrl http://localhost:3000/
```