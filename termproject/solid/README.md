# solid

Provides a deployment of the [Community Solid Server](https://communitysolidserver.github.io/CommunitySolidServer/7.x/) v7.3.1 and pre-populates it with sample data for bacterial genomics.

## Start Container

Start the server container with

```
podman pull node:26-slim
podman run -it --rm \
    --no-hosts \
    --name solid-server \
    -p 3000:3000 \
    -v ./config:/opt/solid-config:Z \
    -v ./sample-data:/opt/solid-sample-data:Z \
    -v ./storage:/opt/solid-storage:Z \
    --entrypoint bash \
    node:26-slim
```

If you use docker rather than podman, you may need to tweak that command a bit.

## First-Time Initialization

In the container, run

```
npx @solid/community-server@7.3.1 \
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
npx @solid/community-server@7.3.1 \
    --config /opt/solid-config/config.json \
    --rootFilePath /opt/solid-storage \
    --baseUrl http://localhost:3000/
```

## Use App

In your browser, navigate to

```
http://localhost:3000/.account/
```

The pre-populated account credentials are:

```
Email: hello@example.com
Password: password
```