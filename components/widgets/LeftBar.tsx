"use client";
import { useState } from "react";
import { Box } from "@mui/material";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function LeftBar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const isContactPage = pathname === "/contact";

  return (
    <Box
      component="aside"
      sx={{
        position: "fixed",
        left: 0,
        right: "auto",
        top: "50%",
        transform: collapsed
          ? "translate(-40px, -50%)"
          : "translate(0, -50%)",
        transition: "transform 0.3s ease",
        zIndex: 5000,
        display: isContactPage ? { xs: "none", lg: "flex" } : "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "40px",
        borderRadius: "0 12px 12px 0",
      }}
    >
      <Box
        component="button"
        type="button"
        aria-label={collapsed ? "Show quick bar" : "Hide quick bar"}
        onClick={() => setCollapsed((prev) => !prev)}
        sx={{
          width: "100%",
          height: "40px",
          background: "#000",
          border: "none",
          borderRadius: "0 12px 0 0",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          cursor: "pointer",
          color: "#fff",
          fontSize: "20px",
          position: "relative",
        }}
      >
        <span>{collapsed ? "→" : "←"}</span>
        {collapsed && (
          <Box
            component="span"
            sx={{
              position: "absolute",
              left: "40px",
              top: 0,
              width: "28px",
              height: "40px",
              background: "#000",
              color: "#FFDE39",
              borderRadius: "0 10px 10px 0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "16px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
            }}
          >
            →
          </Box>
        )}
      </Box>

      <Box
        component={Link}
        href="/contact"
        sx={{
          width: "100%",
          height: "150px",
          background: "#FFDE39",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textDecoration: "none",
        }}
      >
        <Box
          component="span"
          sx={{
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
            fontSize: "12px",
            color: "#000",
            marginBottom: "10px",
            letterSpacing: "0.5px",
          }}
        >
          Contact Us
        </Box>
        <Box
          component="span"
          sx={{
            writingMode: "vertical-rl",
            transform: "rotate(270deg)",
            fontSize: "15px",
            color: "#000",
          }}
        >
          ✉
        </Box>
      </Box>

      <Box
        component="a"
        href="https://wa.me/918800291352"
        target="_blank"
        rel="noopener noreferrer"
        sx={{
          width: "40px",
          height: "40px",
          background: "#25D366",
          borderRadius: "0 0 12px 0",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          boxShadow: "0 4px 12px rgba(37, 211, 102, 0.5)",
          cursor: "pointer",
        }}
      >
        <Image
          src="/images/icons/whatsapp.png"
          alt="WhatsApp"
          width={32}
          height={32}
        />
      </Box>
    </Box>
  );
}
