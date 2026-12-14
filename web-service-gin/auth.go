package main

import (
	"crypto/rand"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

// jwtSecret kommt aus JWT_SECRET. Ohne die Variable wird beim Start ein
// zufälliger Schlüssel erzeugt (alte Tokens sind dann nach Neustart ungültig).
var jwtSecret = loadSecret()

func loadSecret() []byte {
	if s := os.Getenv("JWT_SECRET"); s != "" {
		return []byte(s)
	}
	return []byte(rand.Text())
}

// login prüft Benutzername/Passwort und gibt ein Token zurück.
func login(c *gin.Context) {
	var creds struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}
	if err := c.BindJSON(&creds); err != nil {
		return
	}

	// Nur ein Demo-Benutzer; in echt: Datenbank mit Passwort-Hashes.
	if creds.Username != "admin" || creds.Password != "geheim" {
		c.IndentedJSON(http.StatusUnauthorized, gin.H{"message": "falsche Zugangsdaten"})
		return
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.RegisteredClaims{
		Subject:   creds.Username,
		IssuedAt:  jwt.NewNumericDate(time.Now()),
		ExpiresAt: jwt.NewNumericDate(time.Now().Add(time.Hour)),
	})
	signed, err := token.SignedString(jwtSecret)
	if err != nil {
		c.Status(http.StatusInternalServerError)
		return
	}
	c.IndentedJSON(http.StatusOK, gin.H{"token": signed})
}

// requireAuth lässt nur Anfragen mit gültigem "Authorization: Bearer <token>" durch.
func requireAuth(c *gin.Context) {
	raw, ok := strings.CutPrefix(c.GetHeader("Authorization"), "Bearer ")
	if ok {
		_, err := jwt.Parse(raw,
			func(*jwt.Token) (any, error) { return jwtSecret, nil },
			jwt.WithValidMethods([]string{"HS256"}),
			jwt.WithExpirationRequired(),
		)
		ok = err == nil
	}
	if !ok {
		c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"message": "nicht angemeldet"})
		return
	}
	c.Next()
}
