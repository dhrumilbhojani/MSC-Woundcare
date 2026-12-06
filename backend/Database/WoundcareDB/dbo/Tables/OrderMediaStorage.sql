CREATE TABLE [dbo].[OrderMediaStorage]
(
	[Id] BIGINT IDENTITY (1, 1) NOT NULL,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(), 
    [OrderId] BIGINT NOT NULL, 
    [DocumentType] NVARCHAR(50) NULL, 
    [DocumentURL] NVARCHAR(300) NULL, 
    [DocumentName] NVARCHAR(100) NULL, 
    [DocumentExtention] NVARCHAR(20) NULL, 
    [DocumentSize] DECIMAL(10, 2) NULL, 
    [CreatedBy] UNIQUEIDENTIFIER NULL , 
    [CreatedOn] DATETIME NOT NULL DEFAULT GETUTCDATE(), 
    [UpdatedBy] UNIQUEIDENTIFIER NULL, 
    [UpdatedOn] DATETIME NULL, 
    [IsDeleted] BIT NULL DEFAULT 0
    CONSTRAINT PK_OrderMediaStorage PRIMARY KEY(Id), 
    CONSTRAINT [FK_OrderMediaStorage_Order] FOREIGN KEY ([OrderId]) REFERENCES [Orders]([Id])
)
