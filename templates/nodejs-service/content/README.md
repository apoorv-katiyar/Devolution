# ${{ values.name }}

```sh
npm start   # http://localhost:8080
npm test
```

To change it, open a pull request. The pipeline tests, scans and builds it. After a merge
the new version is published, signed and deployed to http://${{ values.name }}.localhost:8080.

To go back to an earlier version, revert the pull request.
