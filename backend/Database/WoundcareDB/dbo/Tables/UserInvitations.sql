CREATE TABLE [dbo].[UserInvitations]
(
	Id BIGINT IDENTITY(1,1) PRIMARY KEY,
    UnqGUID UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    FirstName VARCHAR(100) NOT NULL,
    LastName VARCHAR(100) NULL,
    Email VARCHAR(100) NULL,
    Phone VARCHAR(15) NULL,
    RoleId BIGINT NOT NULL,
    OrganizationId BIGINT NULL,
    WhiteLabelId BIGINT NOT NULL,
    Facilities NVARCHAR(500) NULL, -- comma-separated facility IDs or names
    IsInvitationAccepted BIT NOT NULL DEFAULT 0,
    OnboardingDate DATETIME NULL,
    InviteCount	int	NULL,
    LastInviteSentOn datetime NULL,
    IsActive BIT NULL ,
    CreatedBy UNIQUEIDENTIFIER NULL,
    CreatedOn DATETIME NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedBy] UNIQUEIDENTIFIER NULL,
    UpdatedOn DATETIME NULL,
    IsDeleted BIT NOT NULL DEFAULT 0,

    CONSTRAINT FK_UserInvitations_Roles FOREIGN KEY (RoleId) REFERENCES Roles(Id),
    CONSTRAINT FK_UserInvitations_Organizations FOREIGN KEY (OrganizationId) REFERENCES Organizations(Id),
    CONSTRAINT FK_UserInvitations_WhiteLabels FOREIGN KEY (WhiteLabelId) REFERENCES WhiteLabels(Id)
)
