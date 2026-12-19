package config

import (
	"strings"

	"iqz-technical-test/pkg/config"
	"iqz-technical-test/pkg/environment"
)

type Config struct {
	ServiceName    string     `env:"SERVICE_NAME"`
	ServiceHost    string     `env:"SERVICE_HOST"`
	ServicePort    int        `env:"SERVICE_PORT"`
	AppOptions     AppOptions `mapstructure:"appOptions"`
	SentryDsn      string     `env:"SENTRY_DSN"`
	ReportTimezone string     `env:"REPORT_TIMEZONE" default:"Asia/Jakarta"`
}

func NewConfig(env environment.Environment) (*Config, error) {
	cfg, err := config.BindConfig[*Config](env)
	if err != nil {
		return nil, err
	}

	return cfg, nil
}

func MustNewConfig(env environment.Environment) *Config {
	cfg, err := NewConfig(env)
	if err != nil {
		panic(err)
	}

	return cfg
}

type AppOptions struct {
	ServiceName string `mapstructure:"serviceName" env:"SERVICE_NAME"`
}

func (cfg *AppOptions) GetMicroserviceNameUpper() string {
	return strings.ToUpper(cfg.ServiceName)
}

func (cfg *AppOptions) GetMicroserviceName() string {
	return cfg.ServiceName
}
