# bed-crud

Reads and writes bed files for display on jbrowse

Borrows extensively from https://github.com/0dataapp/hello/tree/main/solid/solid-rest-api

Start the server container with

```
podman run -it --rm \
    --no-hosts \
    --name bed-crud-server \
    --network solid-term-project \
    -p 7000:7000 \
    -v ./:/opt/bed-crud:Z \
    --entrypoint bash \
    node:24-slim
```

In the container, start the server with

```
cd  /opt/bed-crud
npx vite .
```

Then navigate to

```
http://localhost:7000/
```