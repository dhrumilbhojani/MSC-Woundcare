CREATE TABLE [dbo].[EmailTemplates]
(
	[Id] BIGINT IDENTITY (1, 1) NOT NULL, 
    [TemplateName] NVARCHAR(100) NULL, 
    [TemplateContent] NVARCHAR(MAX) NULL,
    [Subject] NVARCHAR(1000) NULL,
    [IsActive] BIT NOT NULL DEFAULT 1, 
    [IsDeleted] BIT NOT NULL DEFAULT 0,
    CONSTRAINT PK_PRIMARYKEY PRIMARY KEY(Id)
)
