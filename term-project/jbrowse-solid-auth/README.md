# jbrowse-solid-auth

Fork of [jbrowse-plugin-template](https://github.com/GMOD/jbrowse-plugin-template) that integrates with the Solid server.

Most of the code for `src/SolidOAuthModel` is borrowed from the builtin [OAuthModel](https://github.com/GMOD/jbrowse-components/tree/v4.3.0/plugins/authentication/src/OAuthModel). I couldn't figure out how to extend it.

This plugin is necessary because Solid requires using client credentials for fetching access tokens, which JBrowse doesn't implement. A new client is dynamically registered on each use.

## Development

From a terminal open to this directory, you can start the plugin development server with:

```bash
bash scripts/host/start-build-container.sh
```
