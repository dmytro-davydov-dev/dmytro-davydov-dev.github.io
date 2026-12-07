import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link as RouterLink, Navigate } from 'react-router-dom';
import { Box, Typography, Chip, Button, Divider, Dialog, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LaunchIcon from '@mui/icons-material/Launch';
import GitHubIcon from '@mui/icons-material/GitHub';
import CodeIcon from '@mui/icons-material/Code';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { PORTFOLIO_PROJECTS } from '../data/portfolioProjects';

const zoomableSx = {
  cursor: 'zoom-in',
  transition: 'border-color 0.2s, box-shadow 0.2s',
  '&:hover': {
    borderColor: 'rgba(0, 212, 255, 0.45)',
    boxShadow: '0 0 24px rgba(0, 212, 255, 0.15)',
  },
};

const navButtonSx = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  color: '#e2e8f0',
  background: 'rgba(8, 12, 20, 0.7)',
  border: '1px solid rgba(0, 212, 255, 0.25)',
  '&:hover': { background: 'rgba(0, 212, 255, 0.15)', color: '#00d4ff' },
};

const Lightbox = ({ images, index, title, onClose, onChange }) => {
  const open = index !== null;
  const count = images.length;

  const step = useCallback(
    (delta) => onChange((index + delta + count) % count),
    [index, count, onChange],
  );

  useEffect(() => {
    if (!open || count < 2) return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, count, step]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      aria-label={`${title} screenshot viewer`}
      slotProps={{
        paper: {
          sx: { background: 'transparent', boxShadow: 'none', m: { xs: 1, md: 4 }, overflow: 'visible' },
        },
        backdrop: { sx: { background: 'rgba(4, 6, 10, 0.92)' } },
      }}
    >
      {open && (
        <Box sx={{ position: 'relative' }} onClick={onClose}>
          <Box
            component="img"
            src={images[index]}
            alt={`${title} screenshot ${index + 1}`}
            onClick={(e) => e.stopPropagation()}
            sx={{
              display: 'block',
              maxWidth: { xs: 'calc(100vw - 16px)', md: 'calc(100vw - 64px)' },
              maxHeight: { xs: 'calc(100vh - 16px)', md: 'calc(100vh - 64px)' },
              objectFit: 'contain',
              borderRadius: '12px',
              border: '1px solid rgba(0, 212, 255, 0.2)',
            }}
          />
          <IconButton
            aria-label="Close"
            onClick={onClose}
            sx={{ ...navButtonSx, top: 12, right: 12, transform: 'none' }}
          >
            <CloseIcon />
          </IconButton>
          {count > 1 && (
            <>
              <IconButton
                aria-label="Previous screenshot"
                onClick={(e) => { e.stopPropagation(); step(-1); }}
                sx={{ ...navButtonSx, left: 12 }}
              >
                <ChevronLeftIcon />
              </IconButton>
              <IconButton
                aria-label="Next screenshot"
                onClick={(e) => { e.stopPropagation(); step(1); }}
                sx={{ ...navButtonSx, right: 12 }}
              >
                <ChevronRightIcon />
              </IconButton>
              <Typography
                sx={{
                  position: 'absolute',
                  bottom: 12,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  px: 1.5,
                  py: 0.25,
                  borderRadius: '999px',
                  background: 'rgba(8, 12, 20, 0.7)',
                  color: '#e2e8f0',
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: '0.75rem',
                }}
              >
                {index + 1} / {count}
              </Typography>
            </>
          )}
        </Box>
      )}
    </Dialog>
  );
};

const Hero = ({ image, title, onOpen }) => {
  const [errored, setErrored] = useState(false);

  if (!image || errored) {
    return (
      <Box
        sx={{
          width: '100%',
          aspectRatio: { xs: '4 / 3', md: '16 / 7' },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '16px',
          border: '1px solid rgba(0, 212, 255, 0.12)',
          background: 'linear-gradient(135deg, rgba(0,212,255,0.08), rgba(124,58,237,0.08))',
        }}
      >
        <CodeIcon sx={{ fontSize: 64, color: 'rgba(0, 212, 255, 0.35)' }} />
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={image}
      alt={title}
      onError={() => setErrored(true)}
      onClick={onOpen}
      sx={{
        ...zoomableSx,
        width: '100%',
        maxHeight: 560,
        objectFit: 'cover',
        borderRadius: '16px',
        border: '1px solid rgba(0, 212, 255, 0.12)',
        display: 'block',
      }}
    />
  );
};

const Gallery = ({ images, title, onOpen }) => {
  if (!images || images.length === 0) return null;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
        gap: 2,
        mt: 4,
        mb: 5,
      }}
    >
      {images.map((src, i) => (
        <Box
          key={src}
          component="img"
          src={src}
          alt={`${title} screenshot ${i + 2}`}
          onClick={() => onOpen(i + 1)}
          sx={{
            ...zoomableSx,
            width: '100%',
            objectFit: 'cover',
            borderRadius: '12px',
            border: '1px solid rgba(0, 212, 255, 0.12)',
            display: 'block',
          }}
        />
      ))}
    </Box>
  );
};

const ProjectDetail = () => {
  const { slug } = useParams();
  const project = PORTFOLIO_PROJECTS.find((p) => p.slug === slug);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  if (!project) {
    return <Navigate to="/#portfolio" replace />;
  }

  const allImages = project.images || [];
  const [heroImage, ...galleryImages] = allImages;

  return (
    <Box sx={{ minHeight: '100vh', background: '#080c14', color: '#e2e8f0' }}>
      <Navbar />

      <Box sx={{ pt: { xs: 12, md: 16 }, pb: { xs: 10, md: 14 }, px: { xs: 3, md: 4 }, maxWidth: '1000px', mx: 'auto' }}>
        <Button
          component={RouterLink}
          to="/#portfolio"
          startIcon={<ArrowBackIcon sx={{ fontSize: 18 }} />}
          sx={{
            color: 'text.secondary',
            mb: 4,
            px: 0,
            '&:hover': { color: '#00d4ff', background: 'transparent' },
          }}
        >
          Back to portfolio
        </Button>

        <Hero image={heroImage} title={project.title} onOpen={() => setLightboxIndex(0)} />

        <Box sx={{ mt: 4 }}>
          {project.origin && (
            <Typography
              variant="overline"
              sx={{
                color: '#00d4ff',
                fontFamily: '"JetBrains Mono", monospace',
                letterSpacing: '0.1em',
                fontSize: '0.72rem',
                display: 'block',
                mb: 1,
              }}
            >
              {project.origin}
            </Typography>
          )}

          <Typography
            variant="h2"
            sx={{ fontSize: { xs: '2rem', md: '2.6rem' }, color: 'text.primary', mb: 2 }}
          >
            {project.title}
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 3 }}>
            {project.tags.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                size="small"
                sx={{
                  background: 'rgba(0,212,255,0.08)',
                  color: '#00d4ff',
                  border: '1px solid rgba(0,212,255,0.2)',
                  fontSize: '0.7rem',
                  height: 24,
                }}
              />
            ))}
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: 4 }}>
            {project.deployedUrl ? (
              <Button
                variant="contained"
                href={project.deployedUrl}
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<LaunchIcon />}
                sx={{
                  background: 'linear-gradient(135deg, #00d4ff, #0099bb)',
                  color: '#080c14',
                  fontWeight: 700,
                  '&:hover': {
                    background: 'linear-gradient(135deg, #33ddff, #00c2d4)',
                    boxShadow: '0 0 24px rgba(0, 212, 255, 0.4)',
                  },
                }}
              >
                View Live App
              </Button>
            ) : (
              <Chip
                label="Not publicly deployed yet"
                size="small"
                sx={{
                  background: 'rgba(255,255,255,0.05)',
                  color: 'text.muted',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              />
            )}
            {project.repoUrl && (
              <Button
                variant="outlined"
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<GitHubIcon />}
                sx={{
                  borderColor: 'rgba(0, 212, 255, 0.4)',
                  color: '#00d4ff',
                  '&:hover': {
                    borderColor: '#00d4ff',
                    background: 'rgba(0, 212, 255, 0.06)',
                  },
                }}
              >
                Source Code
              </Button>
            )}
          </Box>

          <Divider sx={{ mb: 4, borderColor: 'rgba(0,212,255,0.08)' }} />

          {project.description.map((para, i) => (
            <Typography
              key={i}
              variant="body1"
              sx={{ color: 'text.secondary', lineHeight: 1.8, mb: 2, fontSize: '1.05rem' }}
            >
              {para}
            </Typography>
          ))}

          <Gallery images={galleryImages} title={project.title} onOpen={setLightboxIndex} />
        </Box>
      </Box>

      <Footer />

      <Lightbox
        images={allImages}
        index={lightboxIndex}
        title={project.title}
        onClose={() => setLightboxIndex(null)}
        onChange={setLightboxIndex}
      />
    </Box>
  );
};

export default ProjectDetail;
