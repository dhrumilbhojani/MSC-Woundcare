CREATE FUNCTION [dbo].[GetWhiteLabelIdByName]
(
    @pWhiteLabelName NVARCHAR(200)
)
RETURNS BIGINT
AS
BEGIN
    DECLARE @WhiteLabelId BIGINT;

    -- Get the WhiteLabel Id where IsDeleted = 0
    SELECT TOP 1 @WhiteLabelId = Id
    FROM WhiteLabels
    WHERE Domain = @pWhiteLabelName AND IsDeleted = 0;

    RETURN @WhiteLabelId;
END;