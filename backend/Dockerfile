FROM golang:1.24.2-alpine AS builder

RUN apk add --no-cache git

ARG SERVICE_NAME=core
ARG SERVICE_HOST
ARG SERVICE_PORT

ENV SERVICE_NAME=${SERVICE_NAME}
ENV SERVICE_HOST=${SERVICE_HOST}
ENV SERVICE_PORT=${SERVICE_PORT}

WORKDIR /service

COPY go.mod go.sum ./
RUN go mod download

COPY schema ./schema
COPY . .

RUN CGO_ENABLED=0 go build -ldflags="-w -s" -o main ./main.go

FROM golang:1.24.2-alpine AS migrate

RUN apk add --no-cache git
RUN go install github.com/pressly/goose/v3/cmd/goose@v3.25.0

WORKDIR /migrations
COPY schema/postgres/migrations /migrations

ENTRYPOINT ["goose", "-dir", "/migrations"]

FROM golang:1.24.2-alpine AS dev

RUN apk add --no-cache git
RUN go install github.com/air-verse/air@v1.61.7

WORKDIR /service

COPY go.mod go.sum ./
RUN go mod download

ENV APP_ENV=development

EXPOSE 3002

CMD ["air", "-c", ".air.toml"]

FROM gcr.io/distroless/base-debian11 AS runtime
ENV APP_ENV=development

WORKDIR /service
COPY --from=builder /service/main .
COPY --from=builder /service/go.mod .
COPY --from=builder /service/config ./config

EXPOSE 3002

CMD ["./main"]
