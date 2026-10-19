FROM golang:1.26-bookworm

WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=1 go build -o /app/forum .

EXPOSE 8080

ENTRYPOINT ["/app/forum"]

