package args

import (
	"flag"
	"fmt"
	"os"
)

// ParseCLI parses raw command-line arguments.
func ParseCLI() bool {
	flag.Usage = func() {
		fmt.Fprintf(os.Stdout, "Usage of forum:\n")
		flag.PrintDefaults()
	}

	// Define CLI flags
	seed := flag.Bool("seed", false, "reset database and seed mock data")

	flag.Parse()

	return *seed
}