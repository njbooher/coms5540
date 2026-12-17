# jbrowse2

Provides a deployment of [JBrowse](https://jbrowse.org/jb2/) 4.3.0 and configuration integrating with the `solid` server.

`webroot/solid_auth_plugin.js` is a copy of `jbrowse-solid-auth/dist/out.js`.

## Start Container

First, ensure that the `solid` server is running by following the README in that directory.

Then start the server container with

```
podman run -it --rm \
    --no-hosts \
    --name jbrowse-server \
    -p 5000:5000 \
    -v ./webroot:/opt/jbrowse-webroot:Z \
    -v ./config/config.json:/opt/jbrowse-webroot/config.json:Z \
    --entrypoint bash \
    node:26-slim
```

If you use docker rather than podman, you may need to tweak that command a bit.

## Start Server

In the container, run

```
npx serve -S -l 5000 /opt/jbrowse-webroot
```

## Use App

In your browser, navigate to

```
http://localhost:5000/
```

Beginner instructions for using JBrowse are available [here](https://jbrowse.org/jb2/docs/user_guides/basic_usage/).

When attempting to view tracks for PXO99A and BLS256, the browser will attempt to open an OAuth consent popup for the Solid server.

If you did not previously authenticate with the Solid pod prior, the credentials you will need are:

```
Email: hello@example.com
Password: password
```

After authenticating and opening a genome view, click the 'Open Track Selector' button and select one or more tracks to show on the viewer. The data is loaded from the Solid pod.