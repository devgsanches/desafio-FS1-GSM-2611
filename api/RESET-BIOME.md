## Reset do Biome (servidor da extensão)

```sh
pnpm biome stop
rm -rf ~/Library/Caches/dev.biomejs.biome
```

Após, na IDE: "Biome: Restart" ou "Developer: Reload Window".

Para remover apenas os logs:

```sh
pnpm biome clean
```
