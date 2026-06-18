import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';

export function Settings() {
  const { settings, updateSetting, updateGenerator } = useSettingsStore();
  const { updateSetting: updateAuthSetting, updateLockTimeout, updateLockOnBlur } = useAuthStore();
  const [lockTimeout, setLockTimeout] = useState(settings.lockTimeout.toString());
  const [lockOnBlur, setLockOnBlur] = useState(settings.lockOnBlur.toString());
  const [generatorLength, setGeneratorLength] = useState(settings.generator.length.toString());
  const [generatorUppercase, setGeneratorUppercase] = useState(settings.generator.uppercase.toString());
  const [generatorLowercase, setGeneratorLowercase] = useState(settings.generator.lowercase.toString());
  const [generatorNumbers, setGeneratorNumbers] = useState(settings.generator.numbers.toString());
  const [generatorSymbols, setGeneratorSymbols] = useState(settings.generator.symbols.toString());
  const [generatorExcludeAmbiguous, setGeneratorExcludeAmbiguous] = useState(settings.generator.excludeAmbiguous.toString());

  const handleLockTimeoutChange = (value: string) => {
    setLockTimeout(value);
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue)) {
      updateLockTimeout(numValue);
    }
  };

  const handleLockOnBlurChange = (value: string) => {
    setLockOnBlur(value);
    updateLockOnBlur(value === 'true');
  };

  const handleGeneratorChange = (key: string, value: string) => {
    const numValue = key === 'excludeAmbiguous' ? value === 'true' : parseInt(value, 10);
    updateGenerator({ [key]: numValue } as any);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Settings</h1>
        <p className="text-[var(--color-text-muted)] mt-1">Configure your vault preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Security Settings</CardTitle>
          <CardDescription>Configure vault security and locking behavior</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Lock Timeout (minutes)"
              type="number"
              value={lockTimeout}
              onChange={(e) => handleLockTimeoutChange(e.target.value)}
              min="1"
              max="60"
              helperText="Auto-lock after inactivity (1-60 minutes)"
            />
            
            <div className="space-y-2">
              <label className="label">Lock on Blur</label>
              <div className="flex gap-2">
                <Button
                  variant={lockOnBlur === 'true' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => handleLockOnBlurChange('true')}
                  className="flex-1"
                >
                  Yes
                </Button>
                <Button
                  variant={lockOnBlur === 'false' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => handleLockOnBlurChange('false')}
                  className="flex-1"
                >
                  No
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Password Generator</CardTitle>
          <CardDescription>Configure the built-in password generator</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Input
              label="Length"
              type="number"
              value={generatorLength}
              onChange={(e) => handleGeneratorChange('length', e.target.value)}
              min="8"
              max="50"
            />
            
            <div className="space-y-2">
              <label className="label">Uppercase</label>
              <div className="flex gap-2">
                <Button
                  variant={generatorUppercase === 'true' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => handleGeneratorChange('uppercase', 'true')}
                  className="flex-1"
                >
                  Yes
                </Button>
                <Button
                  variant={generatorUppercase === 'false' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => handleGeneratorChange('uppercase', 'false')}
                  className="flex-1"
                >
                  No
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="label">Lowercase</label>
              <div className="flex gap-2">
                <Button
                  variant={generatorLowercase === 'true' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => handleGeneratorChange('lowercase', 'true')}
                  className="flex-1"
                >
                  Yes
                </Button>
                <Button
                  variant={generatorLowercase === 'false' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => handleGeneratorChange('lowercase', 'false')}
                  className="flex-1"
                >
                  No
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="label">Numbers</label>
              <div className="flex gap-2">
                <Button
                  variant={generatorNumbers === 'true' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => handleGeneratorChange('numbers', 'true')}
                  className="flex-1"
                >
                  Yes
                </Button>
                <Button
                  variant={generatorNumbers === 'false' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => handleGeneratorChange('numbers', 'false')}
                  className="flex-1"
                >
                  No
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="label">Symbols</label>
              <div className="flex gap-2">
                <Button
                  variant={generatorSymbols === 'true' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => handleGeneratorChange('symbols', 'true')}
                  className="flex-1"
                >
                  Yes
                </Button>
                <Button
                  variant={generatorSymbols === 'false' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => handleGeneratorChange('symbols', 'false')}
                  className="flex-1"
                >
                  No
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="label">Exclude Ambiguous</label>
              <div className="flex gap-2">
                <Button
                  variant={generatorExcludeAmbiguous === 'true' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => handleGeneratorChange('excludeAmbiguous', 'true')}
                  className="flex-1"
                >
                  Yes
                </Button>
                <Button
                  variant={generatorExcludeAmbiguous === 'false' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => handleGeneratorChange('excludeAmbiguous', 'false')}
                  className="flex-1"
                >
                  No
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}