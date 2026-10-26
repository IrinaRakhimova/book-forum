package models

type ProfileData struct {
	ID int64
	Username string
	AvatarFilename string
}

type Profile struct {
	ID int64 `json:"id"`
	Username string `json:"username"`
	AvatarURL *string `json:"avatar_url"`
}

type AvatarResponse struct {
	AvatarURL string `json:"avatar_url"`
}