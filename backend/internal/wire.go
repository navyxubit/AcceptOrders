//go:build wireinject

package internal

import (
	"github.com/acceptorders/backend/internal/application"
	"github.com/acceptorders/backend/internal/config"
	"github.com/acceptorders/backend/internal/domain"
	"github.com/acceptorders/backend/internal/infrastructure/auth"
	"github.com/acceptorders/backend/internal/infrastructure/persistence"
	"github.com/acceptorders/backend/internal/interfaces/rest"
	"github.com/google/wire"
)

func provideDatabaseConfig(cfg *config.Config) config.DatabaseConfig { return cfg.Database }
func provideJWTConfig(cfg *config.Config) config.JWTConfig          { return cfg.JWT }

func InitializeApp(cfg *config.Config) (*App, error) {
	wire.Build(
		provideDatabaseConfig,
		provideJWTConfig,
		persistence.NewPostgresDB,

		// Repositories
		persistence.NewUserRepository,
		wire.Bind(new(domain.UserRepository), new(*persistence.UserRepository)),
		persistence.NewTaskRepository,
		wire.Bind(new(domain.TaskRepository), new(*persistence.TaskRepository)),
		persistence.NewBidRepository,
		wire.Bind(new(domain.BidRepository), new(*persistence.BidRepository)),
		persistence.NewEscrowRepository,
		wire.Bind(new(domain.EscrowRepository), new(*persistence.EscrowRepository)),
		persistence.NewReviewRepository,
		wire.Bind(new(domain.ReviewRepository), new(*persistence.ReviewRepository)),
		persistence.NewNotificationRepository,
		wire.Bind(new(domain.NotificationRepository), new(*persistence.NotificationRepository)),

		// Auth
		auth.NewJWTManager,

		// Services
		application.NewAuthService,
		application.NewTaskService,
		application.NewBidService,
		application.NewEscrowService,
		application.NewReviewService,
		application.NewNotificationService,

		// Handlers
		rest.NewAuthHandler,
		rest.NewTaskHandler,
		rest.NewBidHandler,
		rest.NewEscrowHandler,
		rest.NewReviewHandler,
		rest.NewNotificationHandler,
		rest.NewFreelancerHandler,
		rest.NewAdminHandler,
		rest.NewRouter,

		NewApp,
	)
	return nil, nil
}
