# configkit

Layered configuration loader. Merge a base object, a JSON file and environment
variables into one object, then read values with a dot path.

## Install

```sh
npm install configkit
```

## Usage

```js
const { load, get } = require('configkit');

const config = load({
  base: { port: 3000, db: { host: 'localhost', pool: 5 } },
  file: 'config.json',
  envPrefix: 'APP_',
});

get(config, 'db.host');      // 'localhost'
get(config, 'db.port', 5432); // fallback when missing
```

`APP_DB__HOST=db.internal` becomes `config.db.host`, because `__` separates
path segments. Values are coerced: `true`, `false`, `null`, numbers and JSON
literals are converted; everything else stays a string.

## API

| function | description |
| --- | --- |
| `load(options)` | base + file + env, merged left to right |
| `merge(a, b)` | deep merge of two plain objects |
| `fromEnv(prefix, env)` | environment object built from prefixed variables |
| `get(obj, 'a.b.c', fallback)` | dot-path read |
| `set(obj, 'a.b.c', value)` | dot-path write |
| `getDefaults()` | current option defaults |

## Options

| option | default | meaning |
| --- | --- | --- |
| `base` | `{}` | first layer |
| `file` | `null` | JSON file, resolved against `process.cwd()` |
| `envPrefix` | `''` | only variables with this prefix are read |
| `environment` | `process.env` | environment source |
| `coerce` | `true` | convert scalars and JSON literals |
| `allowMissingFile` | `true` | ignore a missing file instead of throwing |

## License

MIT
