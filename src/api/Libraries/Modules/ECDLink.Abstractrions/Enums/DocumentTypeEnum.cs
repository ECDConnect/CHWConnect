using System.ComponentModel;

namespace ECDLink.Abstractrions.Enums
{
    public enum FileTypeEnum
    {
        [Description("unknown")]
        Unknown = 0,
        [Description("theme")]
        Theme = 1,
        [Description("profile-image")]
        ProfileImage = 2,
        [Description("child")]
        Child = 4,
        [Description("care-giver")]
        CareGiver = 5,
        [Description("maternal-case-record")]
        MaternalCaseRecord = 12,
        [Description("road-to-health-book")]
        RoadToHealthBook = 13,
        [Description("content-image")]
        ContentImage = 14,
        [Description("club-activity-upload")]
        ClubActivityUpload = 25,
        [Description("reports")]
        Reports = 9999,
        [Description("config")]
        Config = 10000
    }
}
