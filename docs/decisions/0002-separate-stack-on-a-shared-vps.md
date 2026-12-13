# A separate stack on a shared VPS

terra-brain runs on a VPS that already hosts another project. It is its own Docker Compose stack, and it must stay easy to move to its own server.

Nginx and certbot (the **edge**) serve the whole VPS, so they belong to no single app. They get their own repository, `vps-edge`, which holds the routing for every site. An app and the edge share only two things: the external Docker network `edge`, and the app's name and port on it.

The reasons:

- **Cost.** One small VPS is enough for now.
- **It is always on,** and the lamp can be controlled from anywhere.
- **Clear ownership.** No app's repository contains another app's configuration.

## Rules that keep it portable

- One stack per app, with its own compose file, data, secrets and `/srv/<app>/` folder.
- Addresses and passwords come from the environment, never from the code.
- The board connects to a host name, never to an IP address.
- Images are built in GitHub Actions, so any server can run them.

Moving to another server then means: start the stack there with its own edge, copy the data, change the DNS record, and remove the site from the old edge.

## Considered options

**A server at home** (for example a Raspberry Pi) would keep working when the home internet is down. It was rejected because it is one more device to buy and maintain, and reaching it from outside needs extra setup.

**Keeping the edge in the other project's repository** was rejected because that project would then own terra-brain's routing.

**Each project deploying its own Nginx file** into a shared folder was rejected because one broken file could stop Nginx for every site.

**Traefik instead of Nginx** would let each app describe its own routing. It was rejected because it replaces a setup that already works.

## Consequences

- When the home internet is down, the light cannot be controlled from the phone.
- The web page is public, so it needs a login from the first deploy.
- The edge handles web traffic only. The broker needs its own public port (8883), or the edge has to learn to forward it. To be decided at the first deploy.
- The apps share memory and disk, so a problem in one can slow down the other.
- The edge has to be moved out of the other project before the first deploy.
