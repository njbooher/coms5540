# jbrowse2

Start the server container with

```
podman run -it --rm \
    --no-hosts \
    --name jbrowse-server \
    --network solid-term-project \
    -p 5000:5000 \
    -v ./webroot:/opt/jbrowse-webroot:Z \
    -v ./config/config.json:/opt/jbrowse-webroot/config.json:Z \
    --entrypoint bash \
    node:26-slim
```

In the container, start the server with

```
npx serve -S -l 5000 /opt/jbrowse-webroot
```

