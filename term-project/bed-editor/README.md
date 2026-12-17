# bed-editor

Reads and writes a BED file stored in a Solid pod. The app is based on the [solid-rest-api](https://github.com/0dataapp/hello/tree/main/solid/solid-rest-api) demo project

## Start Server

First, ensure that the `solid` server is running by following the [README.md](../solid/README.md).

Next, from a terminal open to this directory, you can start the server with:

```bash
bash scripts/host/start-server-container.sh
```

When prompted to install a package, answer yes.

## Use App

In your browser, navigate to

```
http://localhost:7000/
```

You should see something like this:

![BED Editor Start Page](../images/bed-editor-start.png)

Click 'Log in with Solid'. The browser will redirect to an authorization page for the Solid server.

![BED Editor Auth Page](../images/bed-editor-auth.png)

Click Authorize. 

You will be redirected back to the app and should see something like this:

![BED Editor Interface](../images/bed-editor-interface.png)

The list of features has been loaded from the Solid pod, specifically the `pxo99a/pxo99a.txt' file.

Clicking the 'Delete' button next to a feature will remove feature from display and from that file. If you reload the JBrowse page, the feature should also have been removed from the 'PXO99A Features' track.

Clicking the 'Create new feature' button will open a series of prompts to collect the information for a new feature. When complete, it will be added to the end of the features list. If you reload the JBrowse page, the feature should also now appear as part of the 'PXO99A Features' track.