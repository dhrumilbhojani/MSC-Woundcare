CREATE TABLE [dbo].[TemplateTagDetails]
(
	[Id] BIGINT IDENTITY (1, 1) NOT NULL,
    [TemplateId] BIGINT NOT NULL, 
    [TemplateTagId] BIGINT NOT NULL,
    CONSTRAINT PK_TEMPLATETAGDETAILS PRIMARY KEY(Id), 
    CONSTRAINT [FK_TemplateTagDetails_EmailTemplates] FOREIGN KEY ([TemplateId]) REFERENCES [EmailTemplates]([Id]), 
    CONSTRAINT [FK_TemplateTagDetails_TemplateTags] FOREIGN KEY ([TemplateTagId]) REFERENCES [TemplateTags]([Id])
)
