CREATE TABLE [dbo].[UserRoles]
(
	[Id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    [UserId] BIGINT NOT NULL FOREIGN KEY REFERENCES [dbo].[Users]([Id]),
    [WhiteLabelId] BIGINT NOT NULL FOREIGN KEY REFERENCES [dbo].[WhiteLabels]([Id]),
    UserInviteId BIGINT NOT NULL,
    [RoleId] BIGINT NOT NULL FOREIGN KEY REFERENCES [dbo].[Roles]([Id]),
    [OrganizationId] BIGINT NULL FOREIGN KEY REFERENCES [dbo].[Organizations]([Id]),
    [IsDeleted] BIT NOT NULL DEFAULT (0),
    [IsActive] BIT NOT NULL DEFAULT (1),
    [CreatedBy] UNIQUEIDENTIFIER NULL,
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()),
    [UpdatedBy] UNIQUEIDENTIFIER NULL,
    [UpdatedOn] DATETIME NULL,

     CONSTRAINT FK_UserRoles_UserInvitations FOREIGN KEY (UserInviteId) REFERENCES UserInvitations(Id),
)
