package config

type Config struct {
	Port string
	DBPath string
	AvatarDir string
}

func Load() Config {
	return Config{
		Port: ":8080",
		DBPath: "./database.db",
		AvatarDir: "api/uploads/avatars",
	}
}