using System;
using System.Collections.Generic;
using System.Linq;

namespace EcdLink.Api.CoreApi.Managers
{
    public class BaseManager
    {

        public BaseManager()
        {
        }

        public static DateTime StartOfWeek(DateTime dt, DayOfWeek startOfWeek)
        {
            int diff = (7 + (dt.DayOfWeek - startOfWeek)) % 7;
            return dt.AddDays(-1 * diff).Date;
        }

        public string FormatBulletList(Array arrData)
        {
            var result = "";
            foreach (var item in arrData)
            {
                result = result + "<li>" + item + "</li>";
            }

            return result;
        }

        #region ManageImmunisationData
        public static string FormatListWithAnd(IReadOnlyList<string> items)
        {
            if (items.Count == 0) return "";
            if (items.Count == 1) return items[0];
            if (items.Count == 2) return $"{items[0]} and {items[1]}";

            return string.Join(", ", items.Take(items.Count - 1)) + $", and {items[^1]}";
        }

        public static string BuildMissedPhrase(string firstName, IReadOnlyList<string> missedItems, bool allMissed)
        {
            if (allMissed)
            {
                return $"{firstName} missed an immunisation, deworming, and Vitamin A supplement";
            }

            var parts = new List<string>();

            if (missedItems.Contains("Immunisation"))
                parts.Add("immunisation");

            if (missedItems.Contains("Deworming"))
                parts.Add("deworming");

            if (missedItems.Contains("Vitamin A"))
                parts.Add("Vitamin A supplement");

            if (parts.Count == 1)
                return $"{firstName} missed a {parts[0]}";

            if (parts.Count == 2)
                return $"{firstName} missed a {parts[0]} and {parts[1]}";

            // 3 items already handled above
            return $"{firstName} missed an immunisation, deworming, and Vitamin A supplement";
        }

        // Small record/struct to avoid magic strings
        public record ImmunisationCheck(
            string Question,
            string NoReferralType,
            string NoComment,
            string NoMessage,
            string YesComment
        );
        #endregion

    }
}

