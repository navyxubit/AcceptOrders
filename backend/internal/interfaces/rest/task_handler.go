package rest

import (
	"net/http"
	"strconv"

	"github.com/acceptorders/backend/internal/application"
	"github.com/acceptorders/backend/internal/domain"
	"github.com/gin-gonic/gin"
)

type TaskHandler struct {
	taskService *application.TaskService
}

func NewTaskHandler(taskService *application.TaskService) *TaskHandler {
	return &TaskHandler{taskService: taskService}
}

func (h *TaskHandler) Create(c *gin.Context) {
	userID := c.GetInt64("user_id")

	var input application.CreateTaskInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid request: " + err.Error()})
		return
	}

	task, err := h.taskService.CreateTask(userID, input)
	if err != nil {
		c.JSON(http.StatusInternalServerError, domain.ApiResponse{Code: 5000, Message: err.Error()})
		return
	}

	c.JSON(http.StatusCreated, domain.ApiResponse{Code: 0, Message: "success", Data: task})
}

func (h *TaskHandler) Get(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid task ID"})
		return
	}

	task, err := h.taskService.GetTask(id)
	if err != nil {
		c.JSON(http.StatusNotFound, domain.ApiResponse{Code: 4001, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{Code: 0, Message: "success", Data: task})
}

func (h *TaskHandler) List(c *gin.Context) {
	var params domain.TaskListParams
	if err := c.ShouldBindQuery(&params); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid query: " + err.Error()})
		return
	}
	if params.Page < 1 {
		params.Page = 1
	}
	if params.PageSize < 1 || params.PageSize > 100 {
		params.PageSize = 20
	}

	tasks, total, err := h.taskService.ListTasks(params)
	if err != nil {
		c.JSON(http.StatusInternalServerError, domain.ApiResponse{Code: 5000, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{
		Code:    0,
		Message: "success",
		Data: domain.PaginatedResponse{
			Items:    tasks,
			Total:    total,
			Page:     params.Page,
			PageSize: params.PageSize,
		},
	})
}

func (h *TaskHandler) ListMy(c *gin.Context) {
	userID := c.GetInt64("user_id")

	var params domain.TaskListParams
	if err := c.ShouldBindQuery(&params); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid query"})
		return
	}
	if params.Page < 1 {
		params.Page = 1
	}
	if params.PageSize < 1 || params.PageSize > 100 {
		params.PageSize = 20
	}

	tasks, total, err := h.taskService.ListMyTasks(userID, params)
	if err != nil {
		c.JSON(http.StatusInternalServerError, domain.ApiResponse{Code: 5000, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{
		Code:    0,
		Message: "success",
		Data: domain.PaginatedResponse{
			Items:    tasks,
			Total:    total,
			Page:     params.Page,
			PageSize: params.PageSize,
		},
	})
}

func (h *TaskHandler) Categories(c *gin.Context) {
	c.JSON(http.StatusOK, domain.ApiResponse{
		Code:    0,
		Message: "success",
		Data:    domain.Categories(),
	})
}
