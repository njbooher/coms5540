# jbrowse2

Provides a deployment of [JBrowse](https://jbrowse.org/jb2/) 4.3.0 and configuration integrating with the `solid` server.

`webroot/solid_auth_plugin.js` is a copy of `jbrowse-solid-auth/dist/out.js`.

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
http://localhost:5000/
```

You should see something like this:

![JBrowse Start Page](../images/jbrowse-start.png)

Click 'Launch View'. The browser will attempt to open a consent popup for the Solid server.

![JBrowse Auth Page](../images/jbrowse-auth.png)

Click Authorize. 

Now, back in the main window, click the 'Open' button. You should see something like this:

![JBrowse Empty Tracks](../images/jbrowse-empty-tracks.png)

Click the `Open Track Selector` button to show the list of available tracks.

![JBrowse Available Tracks](../images/jbrowse-available-tracks.png)

Check all three boxes.

![JBrowse Tracks Selected](../images/jbrowse-tracks-selected.png)

All of the data displayed has been loaded from Solid server.

Further instructions for using JBrowse are available [here](https://jbrowse.org/jb2/docs/user_guides/basic_usage/).

To edit features included in the 'PXO99A Features' track, proceed to the [BED Editor walkthrough](../jbrowse2/README.md).