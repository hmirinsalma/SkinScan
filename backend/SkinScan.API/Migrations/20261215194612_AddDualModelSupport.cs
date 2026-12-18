using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SkinScan.API.Migrations
{
    /// <inheritdoc />
    public partial class AddDualModelSupport : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "ConfidenceDifference",
                table: "Analyses",
                type: "decimal(65,30)",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "ConfidenceMamba",
                table: "Analyses",
                type: "decimal(65,30)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "ModelsAgree",
                table: "Analyses",
                type: "tinyint(1)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PredictedClassMamba",
                table: "Analyses",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "ScoresJsonMamba",
                table: "Analyses",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ConfidenceDifference",
                table: "Analyses");

            migrationBuilder.DropColumn(
                name: "ConfidenceMamba",
                table: "Analyses");

            migrationBuilder.DropColumn(
                name: "ModelsAgree",
                table: "Analyses");

            migrationBuilder.DropColumn(
                name: "PredictedClassMamba",
                table: "Analyses");

            migrationBuilder.DropColumn(
                name: "ScoresJsonMamba",
                table: "Analyses");
        }
    }
}
