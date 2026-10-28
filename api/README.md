# Commands for Docker

1) Build: sudo docker build -t forum-api ./api
2) Run: 
- Temporary database—deleted when the container stops
sudo docker run --rm -p 8080:8080 forum-api

- Keep the database between runs
sudo docker run --rm -p 8080:8080 \
  --mount source=forum-data,target=/data \
  --workdir /data \
  forum-api