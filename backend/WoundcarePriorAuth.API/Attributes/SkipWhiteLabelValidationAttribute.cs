namespace WoundcarePriorAuth.API.Attributes
{
    /// <summary>
    /// Middleware will check for this attribute before executing validation.
    /// </summary>
    [AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = false, Inherited = true)]
    public sealed class SkipWhiteLabelValidationAttribute : Attribute
    {
        // No properties needed; this is a marker attribute
    }
}