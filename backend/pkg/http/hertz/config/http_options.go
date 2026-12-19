package config

import (
	"fmt"
	"net/url"

	"iqz-technical-test/pkg/config"
	"iqz-technical-test/pkg/environment"
)

var optionName = "httpOptions"

type HertzHttpOptions struct {
	BasePath string `mapstructure:"basePath" validate:"required" env:"SERVICE_BASE_PATH"`
	Port     string `mapstructure:"port" validate:"required" env:"SERVICE_PORT"`
	Host     string `mapstructure:"host" env:"SERVICE_HOST"`
	Name     string `mapstructure:"name" env:"SERVICE_NAME"`
}

func (c *HertzHttpOptions) Address() string {
	return fmt.Sprintf("%s:%v", c.Host, c.Port)
}

func (c *HertzHttpOptions) BasePathAddress() string {
	path, err := url.JoinPath(c.Address(), c.BasePath)
	if err != nil {
		return ""
	}
	return path
}

func ProvideConfig(environment environment.Environment) (*HertzHttpOptions, error) {
	return config.BindConfigKey[*HertzHttpOptions](optionName, environment)
}
